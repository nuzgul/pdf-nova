"""
PDF NOVA promo compositor.

Turns the screencast captures (scratchpad/cap/<clip>/f*.png + log.json) into the finished 30 s video:
blended background in the site's palette, floating browser workspace with rounded corners and a soft
shadow, slow camera moves, cursor overlay, captions, cross-dissolves. Frames are piped to ffmpeg.

usage: python compose.py <cap_dir> <out.mp4> [--vertical] [--frames f1,f2,...] [--png-dir dir]
"""
import json
import math
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
FPS = 30
DUR = 30.0
SRC_W, SRC_H = 1600, 900
CHROME_H = 44
WIN_W, WIN_H = SRC_W, SRC_H + CHROME_H

# Palette: the site's design tokens (src/styles/tokens.css).
INK = (27, 28, 26)
INK_SOFT = (72, 70, 74)
GREY = (96, 93, 97)
VERMILION = (201, 32, 29)
PRIMARY = (163, 0, 10)
ALABASTER = (251, 249, 246)
BONE = (240, 236, 229)
HAIRLINE = (229, 223, 215)


LANG = 'en'
THEME = 'light'  # 'dark' renders the dark-theme recording on the site's obsidian background


def dark():
    return THEME == 'dark'


def ink():
    return (233, 228, 225) if dark() else INK


def ink_soft():
    return (201, 197, 201) if dark() else INK_SOFT

CAPTIONS = {
    'en': {
        'tagline': 'Your PDF. Your Workspace.',
        'edit': 'Edit PDFs with precision',
        'move': 'Move anything, effortlessly',
        'highlight': 'Highlight what matters',
        'text': 'Add text anywhere',
        'sign': 'Sign documents with ease',
        'all': 'Everything in one place',
        'cta': 'Try it free',
    },
    'fr': {
        'tagline': 'Votre PDF. Votre espace de travail.',
        'edit': 'Modifiez vos PDF avec précision',
        'move': 'Déplacez tout, sans effort',
        'highlight': 'Surlignez l’essentiel',
        'text': 'Ajoutez du texte où vous voulez',
        'sign': 'Signez vos documents en toute simplicité',
        'all': 'Tout au même endroit',
        'cta': 'Essayez gratuitement',
    },
    'es': {
        'tagline': 'Tu PDF. Tu espacio de trabajo.',
        'edit': 'Edita PDF con precisión',
        'move': 'Mueve lo que quieras, sin esfuerzo',
        'highlight': 'Resalta lo importante',
        'text': 'Añade texto donde quieras',
        'sign': 'Firma documentos fácilmente',
        'all': 'Todo en un solo lugar',
        'cta': 'Pruébalo gratis',
    },
    'de': {
        'tagline': 'Dein PDF. Dein Arbeitsbereich.',
        'edit': 'PDFs präzise bearbeiten',
        'move': 'Alles mühelos verschieben',
        'highlight': 'Wichtiges hervorheben',
        'text': 'Text überall hinzufügen',
        'sign': 'Dokumente mühelos signieren',
        'all': 'Alles an einem Ort',
        'cta': 'Kostenlos testen',
    },
    'it': {
        'tagline': 'Il tuo PDF. Il tuo spazio di lavoro.',
        'edit': 'Modifica i PDF con precisione',
        'move': 'Sposta tutto, senza sforzo',
        'highlight': 'Evidenzia ciò che conta',
        'text': 'Aggiungi testo ovunque',
        'sign': 'Firma i documenti con facilità',
        'all': 'Tutto in un unico posto',
        'cta': 'Provalo gratis',
    },
    'ar': {
        'tagline': 'ملف PDF الخاص بك. مساحة عملك.',
        'edit': 'عدّل ملفات PDF بدقة',
        'move': 'حرّك أي عنصر بسهولة',
        'highlight': 'ميّز ما يهمّك',
        'text': 'أضف نصًا في أي مكان',
        'sign': 'وقّع مستنداتك بسهولة',
        'all': 'كل شيء في مكان واحد',
        'cta': 'جرّبه مجانًا',
    },
}


def caption(key):
    return CAPTIONS[LANG][key]


def is_arabic(text):
    return any('\u0600' <= ch <= '\u06ff' for ch in text)


def shape(text):
    """Arabic needs shaping + bidi reordering before Pillow's basic layout can draw it."""
    if not is_arabic(text):
        return text
    import arabic_reshaper
    from bidi.algorithm import get_display

    return get_display(arabic_reshaper.reshape(text))


def font(weight, size, text=''):
    if is_arabic(text):
        w = 700 if weight >= 600 else 500
        return ImageFont.truetype(os.path.join(HERE, 'fonts', f'noto-sans-arabic-{w}-normal.ttf'), size)
    return ImageFont.truetype(os.path.join(HERE, 'fonts', f'inter-{weight}-normal.ttf'), size)


def ease_in_out(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


def ease_out(t):
    t = min(1.0, max(0.0, t))
    return 1 - (1 - t) ** 3


def lerp(a, b, k):
    return a + (b - a) * k


def interp_keys(keys, t):
    """keys: [(t, value), ...] sorted; smooth interpolation of scalars or tuples."""
    if t <= keys[0][0]:
        return keys[0][1]
    if t >= keys[-1][0]:
        return keys[-1][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t0 <= t <= t1:
            k = ease_in_out((t - t0) / (t1 - t0)) if t1 > t0 else 1
            if isinstance(v0, (tuple, list)):
                return tuple(lerp(a, b, k) for a, b in zip(v0, v1))
            return lerp(v0, v1, k)
    return keys[-1][1]


def piecewise_linear(keys, t):
    """Linear (no easing) mapping used for time remaps."""
    if t <= keys[0][0]:
        return keys[0][1]
    if t >= keys[-1][0]:
        return keys[-1][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t0 <= t <= t1:
            return lerp(v0, v1, (t - t0) / (t1 - t0)) if t1 > t0 else v1
    return keys[-1][1]


# ---------------------------------------------------------------- source clips
class Clip:
    def __init__(self, path):
        self.dir = path
        log = json.load(open(os.path.join(path, 'log.json')))
        self.t0 = log['frames'][0]['t']
        self.frames = [(f['t'] - self.t0, f['file']) for f in log['frames']]
        self.times = np.array([t for t, _ in self.frames])
        self.marks = {m['name']: m['t'] - self.t0 for m in log['marks']}
        self.mouse = [(m['t'] - self.t0, m['x'], m['y'], m['down']) for m in log['mouse']]
        self.mt = np.array([m[0] for m in self.mouse])
        self._cache = (None, None)

    def frame(self, t):
        i = int(np.searchsorted(self.times, t, side='right') - 1)
        i = max(0, min(i, len(self.frames) - 1))
        if self._cache[0] != i:
            im = Image.open(os.path.join(self.dir, self.frames[i][1])).convert('RGB')
            if im.size != (SRC_W, SRC_H):
                im = im.resize((SRC_W, SRC_H), Image.LANCZOS)
            self._cache = (i, im)
        return self._cache[1]

    def big_change_after(self, t_from, threshold=20.0, window=3.0):
        """Source time of the first frame after t_from whose content jumps (e.g. a modal closing)."""
        prev = None
        for t, f in self.frames:
            if t < t_from - 0.05 or t > t_from + window:
                continue
            a = np.asarray(Image.open(os.path.join(self.dir, f)).convert('L').resize((200, 112)), dtype=np.int16)
            if prev is not None and np.abs(a - prev).mean() > threshold:
                return t
            prev = a
        return None

    def mouse_at(self, t):
        i = int(np.searchsorted(self.mt, t, side='right') - 1)
        if i < 0:
            m = self.mouse[0]
            return m[1], m[2], m[3]
        if i >= len(self.mouse) - 1:
            m = self.mouse[-1]
            return m[1], m[2], m[3]
        a, b = self.mouse[i], self.mouse[i + 1]
        k = (t - a[0]) / (b[0] - a[0]) if b[0] > a[0] else 0
        k = min(1.0, max(0.0, k))
        return lerp(a[1], b[1], k), lerp(a[2], b[2], k), a[3]


# ---------------------------------------------------------------- background
def make_background(w, h):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = xx / w, yy / h
    if dark():
        top = np.array((19, 18, 21), np.float32)
        bottom = np.array((27, 26, 30), np.float32)
    else:
        top = np.array(ALABASTER, np.float32)
        bottom = np.array(BONE, np.float32)
    img = top[None, None, :] * (1 - v[..., None]) + bottom[None, None, :] * v[..., None]

    def glow(cx, cy, r, color, alpha):
        d = np.sqrt(((xx - cx * w) ** 2 + (yy - cy * h) ** 2)) / r
        a = np.clip(1 - d, 0, 1) ** 2 * alpha
        return a[..., None] * (np.array(color, np.float32)[None, None, :] - img)

    grid = ((xx % 64) < 1) | ((yy % 64) < 1)
    if dark():
        img = img + glow(0.80, 0.12, 1250, (110, 10, 18), 0.55)
        img = img + glow(0.22, 0.85, 1100, (61, 18, 24), 0.35)
        img = img + glow(0.55, 0.45, 1500, (40, 36, 42), 0.3)
        img = img + grid[..., None] * 7.0
        vig = 1 - 0.22 * np.clip(np.sqrt(((u - 0.5) * 2) ** 2 + ((v - 0.5) * 2) ** 2) - 0.5, 0, 1) ** 1.5
        img = img * vig[..., None]
        return np.clip(img, 0, 255).astype(np.uint8)
    img = img + glow(0.80, 0.12, 1250, VERMILION, 0.11)
    img = img + glow(0.22, 0.85, 1100, (255, 255, 255), 0.55)
    img = img + glow(0.55, 0.45, 1500, (255, 252, 248), 0.25)
    # faint 64 px drafting grid, as on the site body
    img = img - grid[..., None] * 9.0
    # soft vignette
    vig = 1 - 0.10 * np.clip(np.sqrt(((u - 0.5) * 2) ** 2 + ((v - 0.5) * 2) ** 2) - 0.55, 0, 1) ** 1.5
    img = img * vig[..., None]
    return np.clip(img, 0, 255).astype(np.uint8)


# ---------------------------------------------------------------- window
def rounded_mask(w, h, r):
    m = Image.new('L', (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w - 1, h - 1], radius=r, fill=255)
    return m


CHROME_FONT = font(400, 16)
_chrome_cache = {}


def chrome_bar(url):
    if url in _chrome_cache:
        return _chrome_cache[url]
    bg, dots, pill, pill_line, txt, line = (
        ((27, 26, 30), (62, 59, 64), (33, 31, 36), (52, 49, 54), (156, 137, 134), (44, 42, 46))
        if dark()
        else ((240, 237, 232), (208, 202, 194), (251, 249, 246), HAIRLINE, GREY, HAIRLINE)
    )
    bar = Image.new('RGB', (WIN_W, CHROME_H), bg)
    d = ImageDraw.Draw(bar)
    for i, x in enumerate((24, 46, 68)):
        d.ellipse([x - 6, CHROME_H / 2 - 6, x + 6, CHROME_H / 2 + 6], fill=dots)
    pw, ph = 640, 28
    px, py = (WIN_W - pw) // 2, (CHROME_H - ph) // 2
    d.rounded_rectangle([px, py, px + pw, py + ph], radius=14, fill=pill, outline=pill_line)
    tw = d.textlength(url, font=CHROME_FONT)
    d.text((px + (pw - tw) / 2, py + 5), url, font=CHROME_FONT, fill=txt)
    # hairline under the bar
    d.line([0, CHROME_H - 1, WIN_W, CHROME_H - 1], fill=line)
    _chrome_cache[url] = bar
    return bar


def draw_cursor(d, x, y, down, scale=1.0):
    pts = [(0, 0), (0, 17.5), (4.2, 13.5), (7.3, 20.5), (10.4, 19.2), (7.4, 12.4), (12.6, 12.4)]
    s = 1.35 * scale
    poly = [(x + px * s, y + py * s) for px, py in pts]
    if down:
        d.ellipse([x - 13, y - 13, x + 13, y + 13], outline=VERMILION + (150,), width=2)
    d.polygon(poly, fill=(27, 28, 26, 255), outline=(255, 255, 255, 255))
    d.line(poly + [poly[0]], fill=(255, 255, 255, 230), width=2)
    d.polygon(poly, fill=(27, 28, 26, 255))


WIN_MASK = rounded_mask(WIN_W, WIN_H, 22)


def build_window(src, url, mouse):
    win = Image.new('RGB', (WIN_W, WIN_H))
    win.paste(chrome_bar(url), (0, 0))
    win.paste(src, (0, CHROME_H))
    if mouse is not None:
        overlay = Image.new('RGBA', (WIN_W, WIN_H), (0, 0, 0, 0))
        mx, my, down = mouse
        draw_cursor(ImageDraw.Draw(overlay), mx, my + CHROME_H, down)
        win.paste(overlay, (0, 0), overlay)
    return win


def shadow_layer(w, h, scale):
    """Soft shadow for a w x h window, computed at quarter resolution."""
    q = 4
    pad = int(90 * scale)
    sw, sh = (w + 2 * pad) // q, (h + 2 * pad) // q
    m = Image.new('L', (sw, sh), 0)
    ImageDraw.Draw(m).rounded_rectangle(
        [pad // q, pad // q, pad // q + w // q, pad // q + h // q], radius=max(2, 22 * scale / q), fill=255
    )
    m = m.filter(ImageFilter.GaussianBlur(max(1.0, 12 * scale)))
    m = m.resize((sw * q, sh * q), Image.BILINEAR)
    return m, pad


class Canvas:
    def __init__(self, w, h):
        self.w, self.h = w, h
        bg = make_background(w + 160, h + 120)
        self.bg = Image.fromarray(bg)

    def background(self, dx=0.0, dy=0.0):
        ox = int(80 + dx)
        oy = int(60 + dy)
        return self.bg.crop((ox, oy, ox + self.w, oy + self.h)).copy()

    def place_window(self, canvas, win, scale, cx, cy, alpha=1.0, shadow_alpha=None):
        """Draw the window scaled by `scale`, centred at (cx, cy) on the canvas."""
        w, h = int(round(WIN_W * scale)), int(round(WIN_H * scale))
        x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2))
        if shadow_alpha is None:
            shadow_alpha = 0.6 if dark() else 0.26
        sh, pad = shadow_layer(w, h, scale)
        sh_img = Image.new('RGBA', sh.size, (0, 0, 0, 0) if dark() else (20, 14, 12, 0))
        a = sh.point(lambda v: int(v * shadow_alpha * alpha))
        sh_img.putalpha(a)
        canvas.alpha_composite(sh_img, (x0 - pad, y0 - pad + int(26 * scale)))
        scaled = win.resize((w, h), Image.LANCZOS)
        mask = WIN_MASK.resize((w, h), Image.LANCZOS)
        if alpha < 1.0:
            mask = mask.point(lambda v: int(v * alpha))
        layer = scaled.convert('RGBA')
        layer.putalpha(mask)
        canvas.alpha_composite(layer, (x0, y0))
        if dark():
            # a faint light rim separates the window from the obsidian background
            rim = Image.new('RGBA', (w, h), (0, 0, 0, 0))
            ImageDraw.Draw(rim).rounded_rectangle([0, 0, w - 1, h - 1], radius=int(22 * scale), outline=(255, 218, 213, int(46 * alpha)), width=1)
            canvas.alpha_composite(rim, (x0, y0))


# ---------------------------------------------------------------- text
_text_cache = {}


def text_layer(text, weight, size, color, max_w=None):
    """Rendered text; `max_w` shrinks the size until the line fits (long translations)."""
    key = (text, weight, size, color, max_w)
    if key not in _text_cache:
        shown = shape(text)
        d = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
        while True:
            f = font(weight, size, text)
            bbox = d.textbbox((0, 0), shown, font=f)
            if max_w is None or bbox[2] - bbox[0] <= max_w or size <= 18:
                break
            size -= 2
        w, h = bbox[2] - bbox[0] + 8, bbox[3] - bbox[1] + 8
        im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((4 - bbox[0], 4 - bbox[1]), shown, font=f, fill=color + (255,))
        _text_cache[key] = im
    return _text_cache[key]


def paste_centered(canvas, layer, cx, cy, alpha=1.0):
    if alpha <= 0:
        return
    if alpha < 1.0:
        layer = layer.copy()
        layer.putalpha(layer.getchannel('A').point(lambda v: int(v * alpha)))
    canvas.alpha_composite(layer, (int(cx - layer.width / 2), int(cy - layer.height / 2)))


def caption_alpha(t, t_in, t_out, fade_in=0.6, fade_out=0.45):
    if t < t_in or t > t_out:
        return 0.0, 0.0
    a_in = ease_out((t - t_in) / fade_in)
    a_out = ease_in_out((t_out - t) / fade_out)
    a = min(a_in, a_out)
    rise = (1 - a_in) * 18  # soft upward move on entry
    return a, rise


def draw_caption(canvas, text, t, t_in, t_out, cx, cy, size=46, mark=True):
    a, rise = caption_alpha(t, t_in, t_out)
    if a <= 0:
        return
    layer = text_layer(text, 600, size, ink(), max_w=canvas.width * 0.88)
    paste_centered(canvas, layer, cx, cy + rise, a)
    if mark:
        bar = Image.new('RGBA', (34, 5), VERMILION + (255,))
        paste_centered(canvas, bar, cx, cy + rise - size * 0.95, a)


# ---------------------------------------------------------------- logo
def load_logo(width):
    name = 'logo-dark.webp' if dark() else 'logo-light.webp'
    im = Image.open(os.path.join(REPO, 'public', 'images', 'brand', name)).convert('RGBA')
    im = im.resize((width, int(width * im.height / im.width)), Image.LANCZOS)
    return im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))


# ---------------------------------------------------------------- timeline
class Timeline:
    def __init__(self, cap, vertical=False):
        self.vertical = vertical
        self.W, self.H = (1080, 1920) if vertical else (1920, 1080)
        self.canvas = Canvas(self.W, self.H)
        self.ed = Clip(os.path.join(cap, 'editor'))
        self.merge = Clip(os.path.join(cap, 'merge'))
        self.conv = Clip(os.path.join(cap, 'convert'))
        self.comp = Clip(os.path.join(cap, 'compress'))
        self.tools = Clip(os.path.join(cap, 'tools'))
        self.logo = load_logo(600 if vertical else 720)
        self.small_logo = load_logo(300)
        m = self.ed.marks
        # output time -> editor source time (piecewise linear)
        self.remap_a = [
            (3.0, m['edit_start'] - 0.5),
            (6.6, m['edit_done'] + 0.3),
            (7.3, m['move_start']),
            (11.0, m['highlight_start']),
            (15.0, m['addtext_start']),
            (18.8, m['addtext_done']),
            (19.3, m['addtext_done'] + 0.3),
        ]
        self.dialog_close = self.ed.big_change_after(m['sign_start'])
        self.remap_b = [
            (18.3, m['sign_start'] - 0.2),
            (21.7, m['sign_done']),
            (22.5, m['save_start'] + 1.45),
            (23.4, m['save_start'] + 2.3),
        ]
        # base layout
        if vertical:
            self.base_scale = 0.78
            self.win_cy = 1080
            self.cap_cy = 470
            self.cap_size = 56
        else:
            self.base_scale = 0.80
            self.win_cy = 56 + WIN_H * self.base_scale / 2
            self.cap_cy = 962
            self.cap_size = 46

    # ---- camera: (zoom, focus_x, focus_y) in window source pixels
    def camera_a(self, t):
        keys = [
            (3.0, (1.0, 800, 470)),
            (4.2, (1.0, 800, 470)),
            (6.4, (1.15, 520, 560)),
            (7.6, (1.15, 520, 560)),
            (9.0, (1.10, 880, 440)),
            (11.6, (1.10, 880, 440)),
            (14.4, (1.14, 560, 780)),
            (15.6, (1.14, 560, 780)),
            (19.0, (1.12, 760, 560)),
        ]
        return interp_keys(keys, t)

    def camera_b(self, t):
        keys = [
            (18.4, (1.06, 800, 560)),
            (19.6, (1.06, 800, 560)),
            (21.4, (1.16, 1000, 640)),
            (22.2, (1.08, 1150, 420)),
            (23.4, (1.08, 1150, 420)),
        ]
        return interp_keys(keys, t)

    def window_geometry(self, zoom, fx, fy):
        """Scale and centre for a window zoomed around focus (fx, fy)."""
        scale = self.base_scale * zoom
        w, h = WIN_W * scale, WIN_H * scale
        if self.vertical:
            # the window overflows the narrow canvas: pan so the focus area stays in view
            cx = self.W / 2 - (fx - WIN_W / 2) * scale * 0.7
            cx = min(max(cx, self.W - w / 2), w / 2) if w > self.W else self.W / 2
            cy = self.win_cy - (fy - WIN_H / 2) * scale * 0.5
            cy = min(max(cy, 600 + h / 2), 1880 - h / 2) if h < 1280 else cy
            return scale, cx, cy
        # horizontal: pan towards the focus, keep edges on the canvas; pin the top edge
        top = lerp(56, 34, (zoom - 1) / 0.16)
        cy = top + h / 2
        cx = self.W / 2 - (fx - WIN_W / 2) * scale * 0.5
        margin = 36
        cx = min(max(cx, w / 2 + margin), self.W - w / 2 - margin) if w + 2 * margin < self.W else self.W / 2
        return scale, cx, cy

    def shot_editor(self, t, remap, camera, url, enter=None, soften=None):
        src_t = piecewise_linear(remap, t)
        zoom, fx, fy = camera(t)
        alpha = 1.0
        if enter is not None:
            k = ease_out((t - enter) / 0.8)
            alpha = k
            zoom *= lerp(0.965, 1.0, k)
        scale, cx, cy = self.window_geometry(zoom, fx, fy)
        frame = self.ed.frame(src_t)
        if soften and soften[0] is not None and soften[0] <= src_t < soften[0] + soften[1]:
            # the site closes its modal in one frame; ease that step over a few frames
            before = self.ed.frame(soften[0] - 0.02)
            frame = Image.blend(before, frame, ease_in_out((src_t - soften[0]) / soften[1]))
        win = build_window(frame, url, self.ed.mouse_at(src_t))
        canvas = self.canvas.background((cx - self.W / 2) * -0.06, (zoom - 1) * -40).convert('RGBA')
        self.canvas.place_window(canvas, win, scale, cx, cy, alpha=alpha)
        return canvas

    def shot_tool(self, t, clip, url, t_in, src_in, speed, zoom_keys):
        src_t = src_in + (t - t_in) * speed
        zoom, fx, fy = interp_keys(zoom_keys, t)
        scale, cx, cy = self.window_geometry(zoom, fx, fy)
        frame = clip.frame(src_t)
        win = build_window(frame, url, clip.mouse_at(src_t))
        canvas = self.canvas.background((cx - self.W / 2) * -0.06, (zoom - 1) * -40).convert('RGBA')
        self.canvas.place_window(canvas, win, scale, cx, cy)
        return canvas

    def shot_opening(self, t):
        canvas = self.canvas.background(0, -(t * 1.5)).convert('RGBA')
        k = ease_in_out((t - 0.0) / 3.2)
        s = lerp(0.94, 1.0, k)
        a = min(ease_out((t - 0.15) / 0.9), ease_in_out((3.1 - t) / 0.6))
        logo = self.logo.resize((int(self.logo.width * s), int(self.logo.height * s)), Image.LANCZOS)
        cy = self.H * (0.40 if self.vertical else 0.43)
        paste_centered(canvas, logo, self.W / 2, cy, a)
        tag = text_layer(caption('tagline'), 500, 40 if self.vertical else 36, ink_soft(), max_w=self.W * 0.88)
        ta, rise = caption_alpha(t, 0.7, 3.0, fade_in=0.8, fade_out=0.6)
        paste_centered(canvas, tag, self.W / 2, cy + logo.height / 2 + (90 if self.vertical else 74) + rise, ta)
        return canvas

    def shot_final(self, t):
        canvas = self.canvas.background(0, 0).convert('RGBA')
        k = ease_out((t - 26.4) / 1.6)
        s = lerp(0.92, 1.0, k)
        a = ease_out((t - 26.5) / 0.9)
        logo = self.logo.resize((int(self.logo.width * s), int(self.logo.height * s)), Image.LANCZOS)
        cy = self.H * (0.40 if self.vertical else 0.42)
        paste_centered(canvas, logo, self.W / 2, cy, a)
        url = text_layer('PDF-Nova.com', 600, 48 if self.vertical else 44, ink())
        ua, rise = caption_alpha(t, 27.0, 31, fade_in=0.7)
        gap = 96 if self.vertical else 82
        paste_centered(canvas, url, self.W / 2, cy + logo.height / 2 + gap + rise, ua)
        # "Try it free" as a vermilion pill
        pa, prise = caption_alpha(t, 27.9, 31, fade_in=0.7)
        if pa > 0:
            label = text_layer(caption('cta'), 600, 30 if self.vertical else 27, (255, 255, 255))
            pw, ph = label.width + 72, label.height + 30
            pill = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
            ImageDraw.Draw(pill).rounded_rectangle([0, 0, pw - 1, ph - 1], radius=ph // 2, fill=PRIMARY + (255,))
            pill.alpha_composite(label, (36, 15))
            paste_centered(canvas, pill, self.W / 2, cy + logo.height / 2 + gap + (120 if self.vertical else 104) + prise, pa)
        return canvas

    # ---- shot list: (t_in, t_out, render fn); overlaps are cross-dissolved
    def shots(self):
        tl = self
        M, CV, CP, TO = tl.merge.marks, tl.conv.marks, tl.comp.marks, tl.tools.marks
        drift = lambda z0, z1, f0, f1, t0, t1: [(t0, (z0,) + f0), (t1, (z1,) + f1)]
        return [
            (0.0, 2.8, tl.shot_opening),
            (2.8, 19.0, lambda t: tl.shot_editor(t, tl.remap_a, tl.camera_a, 'pdf-nova.com/edit-pdf', enter=2.8)),
            (18.4, 23.2, lambda t: tl.shot_editor(t, tl.remap_b, tl.camera_b, 'pdf-nova.com/edit-pdf',
                                                  soften=(tl.dialog_close, 0.45))),
            (22.6, 24.3, lambda t: tl.shot_tool(t, tl.merge, 'pdf-nova.com/merge-pdf', 22.6, M['merge_click'] + 0.9, 2.2,
                                                 drift(1.0, 1.07, (800, 470), (1120, 520), 22.6, 24.3))),
            (23.9, 25.5, lambda t: tl.shot_tool(t, tl.conv, 'pdf-nova.com/pdf-to-word', 23.9, CV['convert_click'] + 0.9, 2.2,
                                                 drift(1.0, 1.07, (800, 470), (560, 380), 23.9, 25.5))),
            (25.1, 26.7, lambda t: tl.shot_tool(t, tl.comp, 'pdf-nova.com/compress-pdf', 25.1, CP['compress_click'] + 0.9, 1.6,
                                                 drift(1.0, 1.07, (800, 470), (1200, 560), 25.1, 26.7))),
            (26.3, 27.6, lambda t: tl.shot_tool(t, tl.tools, 'pdf-nova.com/tools', 26.3, TO['scroll'] + 1.0, 1.0,
                                                 drift(1.02, 1.05, (900, 520), (900, 560), 26.3, 27.6))),
            (26.9, 30.0, tl.shot_final),
        ]

    def captions(self):
        return [
            (caption('edit'), 3.4, 6.9),
            (caption('move'), 7.3, 10.9),
            (caption('highlight'), 11.3, 14.9),
            (caption('text'), 15.3, 18.6),
            (caption('sign'), 19.0, 22.4),
            (caption('all'), 22.9, 26.6),
        ]

    def render(self, t):
        active = [(a, b, f) for a, b, f in self.shots() if a <= t < b]
        if not active:
            return self.canvas.background(0, 0).convert('RGBA')
        # cross-dissolve: weight by position inside the overlap of consecutive shots
        base = active[0][2](t)
        for idx in range(1, len(active)):
            a, b, f = active[idx]
            prev_end = active[idx - 1][1]  # the overlap with the previous shot is the dissolve
            k = ease_in_out((t - a) / max(0.01, prev_end - a))
            base = Image.blend(base, f(t), k)
        for text, t_in, t_out in self.captions():
            draw_caption(base, text, t, t_in, t_out, self.W / 2, self.cap_cy, self.cap_size)
        if self.vertical:
            # small wordmark at the top while the workspace is on screen
            a = min(ease_out((t - 3.0) / 0.8), ease_in_out((27.2 - t) / 0.6))
            if a > 0:
                paste_centered(base, self.small_logo, self.W / 2, 250, a)
        # final fade to the background
        if t > 29.3:
            k = ease_in_out((t - 29.3) / 0.7)
            base = Image.blend(base, self.canvas.background(0, 0).convert('RGBA'), k)
        return base.convert('RGB')


def main():
    args = sys.argv[1:]
    cap, out = args[0], args[1]
    vertical = '--vertical' in args
    global LANG, THEME
    if '--theme' in args:
        THEME = args[args.index('--theme') + 1]
        assert THEME in ('light', 'dark'), THEME
    if '--lang' in args:
        LANG = args[args.index('--lang') + 1]
        assert LANG in CAPTIONS, LANG
    tl = Timeline(cap, vertical)
    if '--frames' in args:
        want = [int(x) for x in args[args.index('--frames') + 1].split(',')]
        png_dir = args[args.index('--png-dir') + 1]
        os.makedirs(png_dir, exist_ok=True)
        for i in want:
            tl.render(i / FPS).save(os.path.join(png_dir, f'p{i:04d}.png'))
            print('frame', i, f'{i / FPS:.2f}s')
        return
    n = int(DUR * FPS)
    cmd = [
        'ffmpeg', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{tl.W}x{tl.H}', '-r', str(FPS), '-i', '-',
        '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
        '-r', str(FPS), '-movflags', '+faststart', '-frames:v', str(n), out,
    ]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
    for i in range(n):
        p.stdin.write(tl.render(i / FPS).tobytes())
        if i % 90 == 0:
            print(f'{i}/{n}', flush=True)
    p.stdin.close()
    p.wait()
    print('done', out, p.returncode)


if __name__ == '__main__':
    main()
