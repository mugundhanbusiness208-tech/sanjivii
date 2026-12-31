"""Tidy the project-screen sprites (originals: assets_src/projects_v1_backup/sprites).

1. A front sprite also carried slivers of the screens behind it; each sliver is
   handed back to the screen it belongs to.
2. The food screen's lower edge held a smudge where the figure's head stood.
"""
import json
import re
import numpy as np
import cv2

SRC = 'assets_src/projects_v1_backup/sprites/'
OUT = 'public/projects/'
ids = ['p01_timeless', 'p02_game', 'p03_build', 'p04_driven', 'p05_ideas', 'p06_sound', 'p07_food',
       'p08_travel', 'p09_space', 'p10_play', 'p11_cleaner', 'p12_steps']
cards = json.load(open('public/projects/layout4.json'))['cards']
W, H = 1600, 900
# the measured glass corners (sprite px); the json outlines are loose for the small row
js = open('src/scene4/layout4.js', encoding='utf-8').read()
for c, q in zip(cards, re.findall(r'screen: (\[\[.*?\]\])', js)):
    c['glass'] = [[px + c['box'][0], py + c['box'][1]] for px, py in json.loads(q)]


def mask(quad, grow, feather):
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.array(quad, np.int32)], 255)
    if grow:
        m = cv2.dilate(m, np.ones((2 * grow + 1,) * 2, np.uint8))
    return cv2.GaussianBlur(m, (feather, feather), 0).astype(np.float32) / 255


full = []
for n, c in zip(ids, cards):
    x, y, w, h = c['box']
    f = np.zeros((H, W, 4), np.float32)
    f[y:y + h, x:x + w] = cv2.imread(SRC + n + '.png', cv2.IMREAD_UNCHANGED).astype(np.float32)
    full.append(f)

for a, ca in enumerate(cards):
    for b, cb in enumerate(cards):
        if ca['depth'] >= cb['depth']:
            continue
        x, y, w, h = cb['box']
        inb = np.zeros((H, W), np.float32); inb[y:y + h, x:x + w] = 1
        m = mask(cb['glass'], 9, 7) * (1 - np.maximum(mask(ca['glass'], 9, 7), mask(ca['quad'], 6, 7) if ca['depth'] < .7 else 0)) * inb
        al = full[a][..., 3] / 255 * m
        if al.sum() < 40:
            continue
        ab = full[b][..., 3] / 255
        keep = np.maximum(al, 0)
        out = np.maximum(ab, keep)
        k = np.where(out > 0, np.clip(keep * (1 - ab) + keep * (al > ab), 0, 1) / np.maximum(out, 1e-4), 0)[..., None]
        full[b][..., :3] = full[b][..., :3] * (1 - np.clip(k, 0, 1)) + full[a][..., :3] * np.clip(k, 0, 1)
        full[b][..., 3] = out * 255
        full[a][..., 3] *= 1 - m
        print(ids[a], '->', ids[b], int(al.sum()))

# the food screen: carry its clean left-hand edge and light strip across the smudge
x, y, w, h = cards[6]['box']
s = full[6][y:y + h, x:x + w]
ref = s[:, 40:54].mean(1, keepdims=True)
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
ss = lambda e0, e1, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - e0) / (e1 - e0), 0, 1))
m = (ss(150, 157, yy) * ss(50, 60, xx) * (1 - ss(168, 172, xx) * (yy < 164)))[..., None]
s[..., :3] = s[..., :3] * (1 - m) + ref[..., :3] * m
m = (ss(118, 142, yy) * (1 - ss(154, 157, yy)) * ss(56, 74, xx) * (1 - ss(160, 168, xx)) * .75)[..., None]
s[..., :3] = s[..., :3] * (1 - m) + np.array([18, 14, 24], np.float32) * m
# the backing below the strip fades out instead of ending in a visible block
s[..., 3] *= 1 - ss(172, 186, yy)

for n, c, f in zip(ids, cards, full):
    x, y, w, h = c['box']
    cv2.imwrite(OUT + n + '.png', np.clip(f[y:y + h, x:x + w], 0, 255).astype(np.uint8))
