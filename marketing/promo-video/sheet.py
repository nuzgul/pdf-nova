# Contact sheet of captured frames at given times (seconds from the first frame) or at marks.
import json, sys, os
from PIL import Image, ImageDraw
d = sys.argv[1]; out = sys.argv[2]; sel = sys.argv[3:]
log = json.load(open(os.path.join(d, 'log.json')))
fr = log['frames']; t0 = fr[0]['t']
marks = {m['name']: m['t'] - t0 for m in log['marks']}
def frame_at(t):
    best = fr[0]
    for f in fr:
        if f['t'] - t0 <= t: best = f
        else: break
    return best
times = []
for s in sel:
    if s in marks: times.append((s, marks[s] + 0.3))
    else: times.append((s, float(s)))
cols = 2; w, h = 800, 450
rows = (len(times) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * h), 'white')
dr = ImageDraw.Draw(sheet)
for i, (name, t) in enumerate(times):
    f = frame_at(t)
    im = Image.open(os.path.join(d, f['file'])).convert('RGB').resize((w, h), Image.LANCZOS)
    sheet.paste(im, ((i % cols) * w, (i // cols) * h))
    dr.rectangle([(i % cols) * w, (i // cols) * h, (i % cols) * w + 260, (i // cols) * h + 22], fill='black')
    dr.text(((i % cols) * w + 6, (i // cols) * h + 4), f'{name} @ {t:.1f}s {f["file"]}', fill='white')
sheet.save(out)
print('ok', out)
